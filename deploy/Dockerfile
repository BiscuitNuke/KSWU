# CI packages the already validated export; it does not fetch content or rebuild.
# The digest makes the base image exact. A daily update request brings the newer one.
FROM nginxinc/nginx-unprivileged:stable-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03
# The live feed (feed/feed.py) runs from this same image as a second service.
USER root
# The base image can be weeks old. This brings the security fixes that came out since.
# It holds nginx at one version, and nginx is not in the repositories of Alpine, so nginx has a line of its own. It comes from
# the stable repository of nginx.org, and apk checks it with the key that the base image already has. The site uses no modules, so they go.
RUN apk del --no-cache nginx-module-xslt nginx-module-geoip nginx-module-image-filter nginx-module-njs \
    && apk add --no-cache --upgrade -X "https://nginx.org/packages/alpine/v$(cut -d. -f1,2 /etc/alpine-release)/main" nginx \
    && apk upgrade --no-cache && apk add --no-cache python3 && install -d -o 101 -g 101 /live
# After the packages: the nginx package has an index.html of its own and puts it over the one of the site.
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY deploy/headers.conf /etc/nginx/ksw-headers.conf
COPY out /usr/share/nginx/html
COPY feed/feed.py /feed/feed.py
USER 101:101
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
ENTRYPOINT ["nginx"]
CMD ["-g", "daemon off;"]
