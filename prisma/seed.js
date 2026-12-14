import { db } from '../src/prisma/db.ts'

const users = [
  {
    email: 'jane@prisma.io',
    name: 'Jane',
    posts: [
      {
        title:
          'Comparing Database Types: How Database Types Evolved to Meet Different Needs',
        content:
          'https://www.prisma.io/blog/comparison-of-database-models-1iz9u29nwn37/',
        published: true,
      },
      {
        title: 'Analysing Sleep Patterns: The Quantified Self',
        content: 'https://quantifiedself.com/get-started/',
        published: true,
      },
    ],
  },
  {
    email: 'bob@prisma.io',
    name: 'Bob',
    posts: [
      {
        title: 'Deploy a Prisma ORM app to Sevalla',
        content: 'https://docs.sevalla.com/guides/javascript/prisma',
        published: true,
      },
    ],
  },
]

async function main() {
  for (const { posts, ...user } of users) {
    // Running the seed again leaves existing users and their posts as they are.
    const existing = await db.orm.public.User.first({ email: user.email })
    if (existing) continue

    const created = await db.orm.public.User.create({
      ...user,
      posts: (p) => p.create(posts),
    })
    console.log(`Created ${created.email} with ${posts.length} post(s)`)
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => db.close())
