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

## Want to contribute ?
You can !
Just fork the repo on your account and open a PR when your fork works, please check all features you have modified before open Pull Request
A PR without screen of new features and not haven a good description of each feature you added will be deleted

## V2 project ?
Yes, next objective is to put this bot in V2 on a Node.js server in the cloud to host discord bot and adding all collaborators has "super" viewer, in each server with this role you have access to stats and multiple feature just for contributer on Github (so in your PR if you read this, please put your Discord)