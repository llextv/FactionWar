# FactionWar
**A discord bot who change your discord as a BIG faction war**

Objective of the bot are:
- Manage faction (create, delete ...)
- Manage war (create, surrender ...)
- Manage base (create, delete ...)
- Manage item (create, delete, give ...)
- Website to view stats of the bot

**Some Screenshots about the project:**

![alt text](images/image.png)
![alt text](images/image-1.png)
![alt text](images/image-2.png)
![alt text](images/image-3.png)
![alt text](images/image-4.png)

## How to install it ?
- Clone the repositorie
- Run: npm install
- Make .env: 
DISCORD_TOKEN=
CLIENT_ID=
NODE_ENV=dev

DATABASE_URL=""
DATABASE_HOST=""
DATABASE_PORT=""
DATABASE_USER=""
DATABASE_PASSWORD=""
DATABASE_NAME=""

PORT=3000
- Run: npx prisma generate && npx prisma db push
- Run: npm run build
- Run: npm start

## How its works ?
A node.js script start a discord bot with clientId & token put in .env this Node.js also start a web server who publish a web interface on your server port (PORT .env or 3000 by default)