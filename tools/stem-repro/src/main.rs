mod analyze_stems;
mod cli;
mod compare_interstems;
mod design_patch;
mod eq;
mod filter_notes;
mod fit_kick;
mod fit_mastering;
mod measure_timbre;
mod note_profile;
mod notes;
mod optim;
mod optimize_patch;
mod place_stem;
mod placement;
mod rebuild_stem;
mod search_patches;
mod shape_notes;
mod shape_stem;
mod shaping;
mod signal;
mod song;
mod spectral;
mod surge;

fn main() -> anyhow::Result<()> {
    cli::run()
}
