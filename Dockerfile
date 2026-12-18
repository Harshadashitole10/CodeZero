FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
ENV PORT=3001
ENV DATA_DIR=/data
EXPOSE 3001
CMD ["npm","start"]
