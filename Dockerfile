FROM node:20-bullseye-slim
WORKDIR /root/
ENV PUBLIC_URL="/budget-management"
RUN npm i express@4.21.2 body-parser morgan cors
COPY ./dist ./dist/budget-management
COPY server.js ./

CMD ["node", "server.js"]