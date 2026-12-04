FROM node:20-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build


FROM httpd:2.4-alpine

WORKDIR /usr/local/apache2/htdocs/

RUN apk add --no-cache curl \
 && rm -rf /var/cache/apk/*
RUN echo "ServerName ndi-prod" >> /usr/local/apache2/conf/httpd.conf
RUN rm -rf /usr/local/apache2/htdocs/*

COPY --from=build /app/dist/ /usr/local/apache2/htdocs/

CMD ["httpd-foreground"]
