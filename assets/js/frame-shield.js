// Do not display tools inside frames. Host-level frame-ancestors is still preferred.
if (window.self === window.top) document.getElementById('frame-shield').remove()
