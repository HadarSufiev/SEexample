FROM node:20-alpine
WORKDIR /usr/src/app
# התקנת תלויות
COPY package*.json ./
RUN npm install
# העתקת קוד היישום
COPY . .
# הרצת השרת
CMD [ "npm", "start" ]