// The rack with each layer lit. The page shows the first one, and the buttons change the picture.
export default ["edge", "core", "compute", "storage", "identity", "watch"].map(l => [`hub/still-hamlab-${l}`, "#layers", p => p.click(`#pick [data-layer=${l}]`)]);
