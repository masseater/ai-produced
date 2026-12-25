pub mod build_lyric_timing;
pub mod build_reaper_project;
pub mod build_score_midi;
pub mod build_ustx_project;
pub mod check_moras;
pub mod mora;
#[cfg(test)]
pub mod test_repository;

#[global_allocator]
static ALLOCATOR: mimalloc::MiMalloc = mimalloc::MiMalloc;
