# ParkPoint Studio

Demo de estacionamiento en React para presentar el recorrido de un conductor. El recinto, las plazas, las lecturas de patente, el convenio comercial y la tarjeta son ficticios. Se guarda el recorrido en el dispositivo.

## Probar

[Demo en GitHub Pages](https://ivaan22.github.io/parkpoint-studio-demo/). Elegí una plaza, prepará el ingreso con la patente ficticia BBCC12 y ajustá el tiempo de muestra. Luego podés aplicar el beneficio, pagar y simular la salida.

## Desarrollo

Con Node 22.12 o posterior, ejecutar `npm install` y `npm run dev`. Para publicar, ejecutar `npm run build` y subir `docs/` junto al código. Pages sirve la rama main desde /docs. El service worker guarda los recursos para uso offline después de la primera carga.

