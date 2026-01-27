import { redis } from '@/lib/redis'
import { Elysia, t } from 'elysia'
import { nanoid } from 'nanoid'
const ROOM_TTL_SECONDS = 60 * 10 // 10 mins

const rooms = new Elysia({ prefix: "/room" }).post("/create", async ()=>{
  const roomId = nanoid()

  await redis.hset(`meta:${roomId}`,{ // store metatdata for the above chatroom
    connected: [],
    createdAt: Date.now(),
  })

  await redis.expire(`meta:${roomId}`, ROOM_TTL_SECONDS) // It expires the room after the TTL and the data present connected and time in database

  return {roomId}
})

const app = new Elysia({ prefix: '/api' }).use(rooms)
    // .get('/user', ({user: {name: "Sushit"}}))
    // .post('/', ({ body }) => body, {
    //     body: t.Object({
    //         name: t.String()
    //     }),
    // })

export const GET = app.fetch 
export const POST = app.fetch 

export type App = typeof app
