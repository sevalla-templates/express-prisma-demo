<div align="center">
  <a href="https://sevalla.com">
    <img src="./assets/sevalla-logo.png" alt="Sevalla Logo" width="200" height="auto">
  </a>
  <h3 align="center">Express.js + Prisma Example</h3>
  <p align="center">
    A simple Express.js application using Prisma ORM 8 with PostgreSQL
    <br />
    <a href="https://sevalla.com">Deploy to Sevalla</a>
    ·
    <a href="https://docs.sevalla.com/guides/javascript/prisma">Sevalla Prisma guide</a>
    ·
    <a href="https://www.prisma.io/docs/orm?utm_source=sevalla&utm_medium=docs&utm_campaign=ecosystem&utm_content=express-prisma-demo">Prisma ORM documentation</a>
  </p>
</div>

## About This Project

This is a simple Express.js application that demonstrates how to use [Prisma ORM 8](https://www.prisma.io/docs/orm?utm_source=sevalla&utm_medium=docs&utm_campaign=ecosystem&utm_content=express-prisma-demo) with PostgreSQL on Sevalla. The application includes:

- **REST API**: Endpoints that create, read, update and delete users and posts
- **Prisma contract**: The data model in `src/prisma/contract.prisma`, with a checked-in migration
- **Database seeding**: An optional script that adds sample users and posts
- **Frontend**: A simple HTML page for testing the API

Prisma ORM 8 has no `prisma generate` step and no query engine, so the project has no `build` script. Node.js 24 runs the TypeScript client in `src/prisma/db.ts` directly.

This example uses a Prisma ORM 8 release candidate. `package.json` pins the exact versions of `prisma` and the `@prisma/orm-*` packages, because release candidates can change between versions.

## Project Structure

```
├── migrations/            # Migration packages, applied by `prisma db migrate`
├── prisma/
│   └── seed.js            # Database seeding script
├── public/
│   └── index.html         # Simple frontend for testing
├── src/
│   ├── index.js           # Express.js server with API endpoints
│   └── prisma/
│       ├── contract.prisma  # Data model
│       ├── contract.json    # Emitted from the contract, committed
│       ├── contract.d.ts    # Emitted from the contract, committed
│       └── db.ts            # Prisma ORM client
├── prisma.config.ts       # Prisma CLI configuration
└── package.json           # Dependencies and scripts
```

## Local Development

### Prerequisites

- Node.js 24
- PostgreSQL 15 or later

### Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/sevalla-templates/express-prisma-demo.git
   cd express-prisma-demo
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up the database**

   ```bash
   # Point Prisma at your local database
   echo 'DATABASE_URL="postgresql://username:password@localhost:5432/your_database"' > .env

   # Apply the migrations
   npx prisma db migrate

   # (Optional) Seed the database
   npm run db:seed
   ```

4. **Start the development server**

   ```bash
   npm run dev
   ```

The application is available at `http://localhost:3000`.

### Change the data model

Edit `src/prisma/contract.prisma`, then emit the contract, plan a migration and apply it to your local database:

```bash
npx prisma contract emit
npx prisma migration plan --name <change>
npx prisma db migrate
```

Commit the files in `src/prisma/` and the whole `migrations/` folder with the code that uses them.

## Deploying to Sevalla

### Prerequisites

- A Sevalla account. New accounts get free credit.
- This repository pushed to your Git provider, or its public URL

### Deployment Steps

1. **Create the application**
   - In the sidebar, click **Applications**, then **Create** > **Application**
   - Choose your repository and branch, or click **Public repository** and enter this repository's URL
   - If your repository isn't listed, connect your Git provider on the **Git connections** page first. Only company owners and admins can open it.
   - Choose a **Data center** and keep the **Size** at **H1**
   - Click **Create application** (it isn't deployed yet)

2. **Create the database**
   - In the sidebar, click **Databases**, then **Create database**
   - Choose **PostgreSQL** and the newest version
   - Choose the same **Data center** as the application
   - Click **Create database**

3. **Connect the application to the database**
   - Open the application and click the **Networking** tab
   - Under **Connected services**, click **Add internal connection**
   - Choose the database and turn on **Add environment variables to the application**
   - Change the key `DB_URL` to `DATABASE_URL`
   - Click **Add internal connection**

4. **Create the migration job**
   - On the application's **Processes** tab, click **Create process**, then choose **Job**
   - Enter `Migrate` as the **Name** and `npx prisma db migrate --no-advance-ref` as the **Custom start command**
   - Keep the **Start policy** at **Before deployment** and the **Resource** at **H1**
   - Click **Create process**

5. **Deploy**
   - On the application's **Overview** tab, click **Deploy now**

6. **Seed the database (optional)**
   - Once deployed, open the **Web terminal** tab
   - Run: `npm run db:seed`

The job runs before each deployment. It applies the migrations in `migrations/` that the database doesn't have yet. If it fails, the deployment fails and the previous version keeps serving traffic.

On every run, the job also prints a notice about Prisma CLI telemetry and the line `Prisma agent skills are out of date`. The **Logs** tab shows this output as `ERROR`. This is normal and the job still succeeds.

### Environment Variables

| Variable | Required | Value |
| - | - | - |
| `DATABASE_URL` | Yes | `DB_URL` from the internal connection, renamed |

### Upgrading a deployment of the Prisma ORM 6 version

**Do not redeploy an app that you made from the earlier version until you finish these steps.** A redeploy of such an app builds the new code with no `Migrate` job, and every request fails.

A database that the earlier version of this template created already has the `User` and `Post` tables, so the `Migrate` job stops with `relation "User_email_key" already exists` and changes nothing. Before the first deployment of this version, create the `Migrate` job from step 4 above, turn on the database's [external connection](https://docs.sevalla.com/databases/connect#enable-the-external-connection) and run this once from your computer, in a checkout of this version:

```bash
DATABASE_URL="<external connection URL>" npx prisma db update --no-advance-ref
```

It keeps your data, adds an index on `Post.authorId`, and records the contract in the database. After that, the `Migrate` job reports no operations.

When the command finishes, turn off the external connection, or add your IP address under **IP restrictions**. Without an IP allowlist, the external connection accepts every IP address.

## API Endpoints

- `GET /api` - Status check
- `GET /api/feed` - List published posts with their authors
- `GET /api/filterPosts?searchString=<text>` - Search posts by title or content
- `GET /api/post/:id` - Get a post by ID
- `POST /api/user` - Create a user (`email`, `name`)
- `POST /api/post` - Create a draft post (`title`, `content`, `authorEmail`)
- `PUT /api/publish/:id` - Publish a post
- `DELETE /api/post/:id` - Delete a post

## Learn More

- [Use PostgreSQL from Node.js with Prisma](https://docs.sevalla.com/guides/javascript/prisma) in the Sevalla docs
- [Reading data](https://www.prisma.io/docs/orm/fundamentals/reading-data?utm_source=sevalla&utm_medium=docs&utm_campaign=ecosystem&utm_content=express-prisma-demo) and [writing data](https://www.prisma.io/docs/orm/fundamentals/writing-data?utm_source=sevalla&utm_medium=docs&utm_campaign=ecosystem&utm_content=express-prisma-demo) with Prisma ORM

## Contributing

Feel free to submit issues and enhancement requests!

## License

This project is open source and available under the MIT License.
