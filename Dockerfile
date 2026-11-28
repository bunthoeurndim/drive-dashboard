# Static site for Railway (and any static host)
# Serves the repo as a plain website: / is the Leaflet/Esri preview Home,
# /ferrostar/ is the Ferrostar real-app Home with the custom style.
FROM nginx:alpine
COPY . /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
