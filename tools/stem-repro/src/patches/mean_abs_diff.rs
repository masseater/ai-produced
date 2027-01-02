use anyhow::Result;

use crate::sound::mean;

pub fn mean_abs_diff(a: &[f64], b: &[f64]) -> Result<f64> {
    mean(a.iter().zip(b).map(|(x, y)| (x - y).abs()))
}
