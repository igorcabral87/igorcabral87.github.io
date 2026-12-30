import fs from "fs";
for (const p of ["briefing", "blog", "services/art-direction", "project/anina", "project/tatiana", "project/cla-da-mata", "project/market-square", "project/startech", "project/steadfast-solace", "project/pikamagik", "blog/rebranding-restaurantes-bares-hamburguerias", "blog/identidade-visual-para-restaurantes", "blog/restaurant-branding-cost", "blog/coffee-shop-branding", "blog/restaurant-branding-guide"]) { fs.mkdirSync("dist/"+p,{recursive:true}); fs.copyFileSync("dist/index.html","dist/"+p+"/index.html"); }
fs.copyFileSync("dist/index.html","dist/404.html");
