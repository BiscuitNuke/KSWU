// The map with the request at each hop. The page shows the first one, and the buttons change the picture.
export default ["dns", "edge", "caddy", "authentik", "oidc", "gitlab"].map(h => [`hub/still-hop-${h}`, "#trace", p => p.click(`#pick [data-hop=${h}]`)]);
