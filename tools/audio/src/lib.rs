pub mod audio_file;
pub mod describe_vocal_sections;
pub mod find_tempo_octave;
pub mod measure_mix;
pub mod statistics;
#[cfg(test)]
pub mod test_signal;

pub use audio_file::{Decoded, decode};
pub use statistics::{mean, percentile, round};

#[global_allocator]
static ALLOCATOR: mimalloc::MiMalloc = mimalloc::MiMalloc;
