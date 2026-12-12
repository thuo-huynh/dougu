//! Streaming hashes. Feed data in chunks of any size; every chosen algorithm
//! sees each chunk once, so a multi-GB file is read a single time.

use std::fmt;
use std::io::Read;
use std::str::FromStr;

use digest::{DynDigest, Mac};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum Algorithm {
    Md5,
    Sha1,
    Sha256,
    Sha384,
    Sha512,
    Sha3_256,
    Sha3_512,
    Blake3,
    Crc32,
}

impl Algorithm {
    pub const ALL: [Algorithm; 9] = [
        Algorithm::Md5,
        Algorithm::Sha1,
        Algorithm::Sha256,
        Algorithm::Sha384,
        Algorithm::Sha512,
        Algorithm::Sha3_256,
        Algorithm::Sha3_512,
        Algorithm::Blake3,
        Algorithm::Crc32,
    ];

    pub fn id(self) -> &'static str {
        match self {
            Algorithm::Md5 => "md5",
            Algorithm::Sha1 => "sha1",
            Algorithm::Sha256 => "sha256",
            Algorithm::Sha384 => "sha384",
            Algorithm::Sha512 => "sha512",
            Algorithm::Sha3_256 => "sha3-256",
            Algorithm::Sha3_512 => "sha3-512",
            Algorithm::Blake3 => "blake3",
            Algorithm::Crc32 => "crc32",
        }
    }

    /// Whether HMAC is defined for this algorithm.
    pub fn supports_hmac(self) -> bool {
        !matches!(self, Algorithm::Blake3 | Algorithm::Crc32)
    }

    /// Length of the hex digest, used to guess the algorithm of a checksum line.
    pub fn hex_len(self) -> usize {
        match self {
            Algorithm::Crc32 => 8,
            Algorithm::Md5 => 32,
            Algorithm::Sha1 => 40,
            Algorithm::Sha256 | Algorithm::Sha3_256 | Algorithm::Blake3 => 64,
            Algorithm::Sha384 => 96,
            Algorithm::Sha512 | Algorithm::Sha3_512 => 128,
        }
    }
}

impl fmt::Display for Algorithm {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(self.id())
    }
}

impl FromStr for Algorithm {
    type Err = HashError;
    fn from_str(s: &str) -> Result<Self, Self::Err> {
        let n = s.to_ascii_lowercase().replace(['_', ' '], "-");
        Algorithm::ALL
            .into_iter()
            .find(|a| a.id() == n || a.id().replace('-', "") == n.replace('-', ""))
            .ok_or_else(|| HashError::UnknownAlgorithm(s.to_string()))
    }
}

#[derive(Debug, PartialEq, Eq)]
pub enum HashError {
    UnknownAlgorithm(String),
    HmacNotSupported(Algorithm),
    NoAlgorithm,
    Cancelled,
    Io(String),
}

impl fmt::Display for HashError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            HashError::UnknownAlgorithm(s) => write!(f, "unknown hash algorithm: {s}"),
            HashError::HmacNotSupported(a) => write!(f, "HMAC is not available for {a}"),
            HashError::NoAlgorithm => write!(f, "choose at least one algorithm"),
            HashError::Cancelled => write!(f, "cancelled"),
            HashError::Io(e) => write!(f, "could not read the input: {e}"),
        }
    }
}

impl std::error::Error for HashError {}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Digest {
    pub algorithm: Algorithm,
    pub hex: String,
}

enum State {
    Plain(Box<dyn DynDigest + Send>),
    Hmac(Box<dyn DynMac + Send>),
    Blake3(Box<blake3::Hasher>),
    Crc32(crc32fast::Hasher),
}

/// Object-safe wrapper so HMACs over different hashes can share one Vec.
trait DynMac {
    fn update(&mut self, data: &[u8]);
    fn finalize(self: Box<Self>) -> Vec<u8>;
}

impl<M: Mac + Send> DynMac for M {
    fn update(&mut self, data: &[u8]) {
        Mac::update(self, data)
    }
    fn finalize(self: Box<Self>) -> Vec<u8> {
        Mac::finalize(*self).into_bytes().to_vec()
    }
}

fn hmac_for(a: Algorithm, key: &[u8]) -> Result<Box<dyn DynMac + Send>, HashError> {
    use hmac::{Hmac, Mac as _};
    // new_from_slice only fails for fixed-size keys, which HMAC never has.
    macro_rules! mk {
        ($h:ty) => {
            Box::new(<Hmac<$h>>::new_from_slice(key).expect("HMAC takes keys of any length"))
        };
    }
    Ok(match a {
        Algorithm::Md5 => mk!(md5::Md5),
        Algorithm::Sha1 => mk!(sha1::Sha1),
        Algorithm::Sha256 => mk!(sha2::Sha256),
        Algorithm::Sha384 => mk!(sha2::Sha384),
        Algorithm::Sha512 => mk!(sha2::Sha512),
        Algorithm::Sha3_256 => mk!(sha3::Sha3_256),
        Algorithm::Sha3_512 => mk!(sha3::Sha3_512),
        other => return Err(HashError::HmacNotSupported(other)),
    })
}

fn plain_for(a: Algorithm) -> State {
    match a {
        Algorithm::Md5 => State::Plain(Box::new(md5::Md5::default())),
        Algorithm::Sha1 => State::Plain(Box::new(sha1::Sha1::default())),
        Algorithm::Sha256 => State::Plain(Box::new(sha2::Sha256::default())),
        Algorithm::Sha384 => State::Plain(Box::new(sha2::Sha384::default())),
        Algorithm::Sha512 => State::Plain(Box::new(sha2::Sha512::default())),
        Algorithm::Sha3_256 => State::Plain(Box::new(sha3::Sha3_256::default())),
        Algorithm::Sha3_512 => State::Plain(Box::new(sha3::Sha3_512::default())),
        Algorithm::Blake3 => State::Blake3(Box::default()),
        Algorithm::Crc32 => State::Crc32(crc32fast::Hasher::new()),
    }
}

/// Computes several digests over the same stream in one pass.
pub struct MultiHasher {
    states: Vec<(Algorithm, State)>,
    bytes: u64,
}

impl MultiHasher {
    /// With `hmac_key`, every algorithm becomes its HMAC; algorithms without an
    /// HMAC form (BLAKE3, CRC32) are rejected rather than silently skipped.
    pub fn new(algorithms: &[Algorithm], hmac_key: Option<&[u8]>) -> Result<Self, HashError> {
        if algorithms.is_empty() {
            return Err(HashError::NoAlgorithm);
        }
        let mut seen = Vec::new();
        let mut states = Vec::new();
        for &a in algorithms {
            if seen.contains(&a) {
                continue;
            }
            seen.push(a);
            let s = match hmac_key {
                Some(k) => State::Hmac(hmac_for(a, k)?),
                None => plain_for(a),
            };
            states.push((a, s));
        }
        Ok(Self { states, bytes: 0 })
    }

    pub fn update(&mut self, data: &[u8]) {
        self.bytes += data.len() as u64;
        for (_, s) in &mut self.states {
            match s {
                State::Plain(d) => d.update(data),
                State::Hmac(m) => m.update(data),
                State::Blake3(h) => {
                    h.update(data);
                }
                State::Crc32(h) => h.update(data),
            }
        }
    }

    pub fn bytes_hashed(&self) -> u64 {
        self.bytes
    }

    pub fn finalize(self) -> Vec<Digest> {
        self.states
            .into_iter()
            .map(|(algorithm, s)| {
                let hex = match s {
                    State::Plain(d) => hex::encode(d.finalize()),
                    State::Hmac(m) => hex::encode(m.finalize()),
                    State::Blake3(h) => h.finalize().to_hex().to_string(),
                    State::Crc32(h) => format!("{:08x}", h.finalize()),
                };
                Digest { algorithm, hex }
            })
            .collect()
    }
}

/// Hashes everything `reader` yields, `chunk_size` bytes at a time.
/// `on_progress` gets the bytes read so far after each chunk and returns
/// `false` to cancel.
pub fn hash_reader<R: Read>(
    mut reader: R,
    algorithms: &[Algorithm],
    hmac_key: Option<&[u8]>,
    chunk_size: usize,
    mut on_progress: impl FnMut(u64) -> bool,
) -> Result<Vec<Digest>, HashError> {
    let mut h = MultiHasher::new(algorithms, hmac_key)?;
    let mut buf = vec![0u8; chunk_size.max(4096)];
    loop {
        let n = match reader.read(&mut buf) {
            Ok(0) => break,
            Ok(n) => n,
            Err(e) if e.kind() == std::io::ErrorKind::Interrupted => continue,
            Err(e) => return Err(HashError::Io(e.to_string())),
        };
        h.update(&buf[..n]);
        if !on_progress(h.bytes_hashed()) {
            return Err(HashError::Cancelled);
        }
    }
    Ok(h.finalize())
}

/// One line of a checksum file such as `sha256sum` output or a BSD-style tag line.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct ChecksumLine {
    pub hex: String,
    pub file: Option<String>,
    /// Algorithm named on the line (BSD style), if any.
    pub algorithm: Option<Algorithm>,
}

/// Reads `hash  file`, `hash *file`, `SHA256 (file) = hash` or a bare hash per line.
pub fn parse_checksums(text: &str) -> Vec<ChecksumLine> {
    text.lines()
        .filter_map(|line| {
            let l = line.trim();
            if l.is_empty() || l.starts_with('#') {
                return None;
            }
            if let Some((left, hex)) = l.rsplit_once(") = ").or_else(|| l.rsplit_once(")= ")) {
                if let Some((alg, file)) = left.split_once(" (") {
                    let hex = hex.trim().to_ascii_lowercase();
                    if is_hex(&hex) {
                        return Some(ChecksumLine { hex, file: Some(file.to_string()), algorithm: alg.trim().parse().ok() });
                    }
                }
            }
            let mut parts = l.splitn(2, char::is_whitespace);
            let hex = parts.next()?.to_ascii_lowercase();
            if !is_hex(&hex) {
                return None;
            }
            let file = parts.next().map(|f| f.trim_start().trim_start_matches('*').to_string()).filter(|f| !f.is_empty());
            Some(ChecksumLine { hex, file, algorithm: None })
        })
        .collect()
}

fn is_hex(s: &str) -> bool {
    !s.is_empty() && s.len().is_multiple_of(2) && s.bytes().all(|b| b.is_ascii_hexdigit())
}

/// Algorithms whose digest has this many hex characters.
pub fn candidates_for_len(len: usize) -> Vec<Algorithm> {
    Algorithm::ALL.into_iter().filter(|a| a.hex_len() == len).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn one(a: Algorithm, data: &[u8], key: Option<&[u8]>) -> String {
        let mut h = MultiHasher::new(&[a], key).unwrap();
        h.update(data);
        h.finalize().remove(0).hex
    }

    #[test]
    fn known_vectors() {
        let abc = b"abc";
        assert_eq!(one(Algorithm::Md5, abc, None), "900150983cd24fb0d6963f7d28e17f72");
        assert_eq!(one(Algorithm::Sha1, abc, None), "a9993e364706816aba3e25717850c26c9cd0d89d");
        assert_eq!(one(Algorithm::Sha256, abc, None), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
        assert_eq!(one(Algorithm::Sha3_256, abc, None), "3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532");
        assert_eq!(one(Algorithm::Blake3, abc, None), "6437b3ac38465133ffb63b75273a8db548c558465d79db03fd359c6cd5bd9d85");
        assert_eq!(one(Algorithm::Crc32, b"123456789", None), "cbf43926");
    }

    #[test]
    fn hmac_rfc4231_case2() {
        assert_eq!(
            one(Algorithm::Sha256, b"what do ya want for nothing?", Some(b"Jefe")),
            "5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843"
        );
        assert_eq!(MultiHasher::new(&[Algorithm::Blake3], Some(b"k")).err(), Some(HashError::HmacNotSupported(Algorithm::Blake3)));
    }

    #[test]
    fn chunking_does_not_change_the_result() {
        let data: Vec<u8> = (0..1_000_003u32).map(|i| (i * 31 % 251) as u8).collect();
        let whole = one(Algorithm::Sha512, &data, None);
        let mut calls = 0;
        let streamed = hash_reader(&data[..], &[Algorithm::Sha512, Algorithm::Md5], None, 4096, |_| {
            calls += 1;
            true
        })
        .unwrap();
        assert_eq!(streamed[0].hex, whole);
        assert!(calls > 200);
    }

    #[test]
    fn cancel_stops_early() {
        let data = vec![0u8; 100_000];
        let r = hash_reader(&data[..], &[Algorithm::Sha256], None, 4096, |n| n < 10_000);
        assert_eq!(r, Err(HashError::Cancelled));
    }

    #[test]
    fn parses_algorithm_names() {
        assert_eq!("SHA-256".parse::<Algorithm>().unwrap(), Algorithm::Sha256);
        assert_eq!("sha3_512".parse::<Algorithm>().unwrap(), Algorithm::Sha3_512);
        assert!("whirlpool".parse::<Algorithm>().is_err());
    }

    #[test]
    fn checksum_lines() {
        let t = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  empty.txt\n\
                 # comment\n\
                 SHA256 (a b.iso) = BA7816BF8F01CFEA414140DE5DAE2223B00361A396177A9CB410FF61F20015AD\n\
                 d41d8cd98f00b204e9800998ecf8427e *bin.dat\n\
                 cbf43926";
        let l = parse_checksums(t);
        assert_eq!(l.len(), 4);
        assert_eq!(l[0].file.as_deref(), Some("empty.txt"));
        assert_eq!(l[1].algorithm, Some(Algorithm::Sha256));
        assert_eq!(l[1].file.as_deref(), Some("a b.iso"));
        assert_eq!(l[2].file.as_deref(), Some("bin.dat"));
        assert_eq!(l[3].file, None);
        assert_eq!(candidates_for_len(64), vec![Algorithm::Sha256, Algorithm::Sha3_256, Algorithm::Blake3]);
    }
}
