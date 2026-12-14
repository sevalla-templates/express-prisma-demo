import express from 'express'
import { or } from '@prisma/orm-postgres/orm-client'
import { db } from './prisma/db.ts'

const app = express()

app.use(express.json())
app.use(express.static('public'))

app.get(`/api`, async (req, res) => {
  res.json({ up: true })
})

app.post(`/api/user`, async (req, res) => {
  const { email, name } = req.body
  const result = await db.orm.public.User.create({ email, name: name ?? null })
  res.json(result)
})

app.post(`/api/post`, async (req, res) => {
  const { title, content, authorEmail } = req.body
  const author = await db.orm.public.User.first({ email: authorEmail })
  if (!author) {
    return res.status(404).json({ error: `No user with email ${authorEmail}` })
  }
  const result = await db.orm.public.Post.create({
    title,
    content: content ?? null,
    published: false,
    authorId: author.id,
  })
  res.json(result)
})

app.put('/api/publish/:id', async (req, res) => {
  const { id } = req.params
  const post = await db.orm.public.Post
    .where({ id: parseInt(id) })
    .update({ published: true })
  res.json(post)
})

app.delete(`/api/post/:id`, async (req, res) => {
  const { id } = req.params
  const post = await db.orm.public.Post.where({ id: parseInt(id) }).delete()
  res.json(post)
})

app.get(`/api/post/:id`, async (req, res) => {
  const { id } = req.params
  const post = await db.orm.public.Post.first({ id: parseInt(id) })
  res.json(post)
})

app.get('/api/feed', async (req, res) => {
  const posts = await db.orm.public.Post
    .where({ published: true })
    .include('author')
    .orderBy((p) => p.id.asc())
    .all()
  res.json(posts)
})

app.get('/api/filterPosts', async (req, res) => {
  const pattern = `%${req.query.searchString ?? ''}%`
  const posts = await db.orm.public.Post
    .where((p) => or(p.title.ilike(pattern), p.content.ilike(pattern)))
    .orderBy((p) => p.id.asc())
    .all()
  res.json(posts)
})

const PORT = process.env.PORT || 3000
const server = app.listen(PORT, () =>
  console.log(`🚀 Server ready on port ${PORT}`),
)

// Finish open requests and close the database connections when Sevalla stops the instance.
process.on('SIGTERM', () => {
  server.close(async () => {
    await db.close()
  })
})
