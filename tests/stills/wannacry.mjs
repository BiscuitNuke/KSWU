// The padlock after each tool. The page shows the first one, and the buttons change the picture.
export default ["strings", "imports", "ida", "x32dbg"].map(t => [`hub/still-wannacry-${t}`, "#switch", p => p.click(`#pick [data-tool=${t}]`)]);
