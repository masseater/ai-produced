mod analyze_stems;
mod cli;
mod compare_interstems;
mod filter_notes;
mod fit_kick;
mod fit_mastering;
mod measure_timbre;
mod note_profile;
mod notes;
mod optim;
mod patches;
mod place_stem;
mod placement;
mod rebuild_stem;
mod shape_notes;
mod shape_stem;
mod shaping;
mod song;
mod sound;

fn main() -> anyhow::Result<()> {
    cli::run()
}
