// middleware

import { NextRequest, NextResponse } from "next/server"
import { redis } from "./lib/redis"
import { nanoid } from "nanoid"

export const proxy= async (req: NextRequest) =>{

  const pathname = req.nextUrl.pathname

  const roomMatch = pathname.match(/^\/room\/([^\/]+)\/?.*$/)
  if(!roomMatch){
    return NextResponse.redirect(new URL("/", req.url))

    
  }

  const roomId = roomMatch[1]

  const meta = await redis.hgetall<{connected: String[]; createdAt: number }>(`meta:${roomId}`)

  if(!meta){
    return NextResponse.redirect(new URL("/?error=room-not-found", req.url))
  }

  const existingToken = req.cookies.get("x-auth-token")?.value

  // user is allowed to join room
  if(existingToken && meta.connected.includes(existingToken)){
    return NextRequest.next()


    // user is not allowed to join room
    // or room is full

    if(meta.connected.length >=2){
      return NextResponse.redirect(new URL("/?error=room-full", req.url))
    }
    
  }

  const response = NextResponse.next()

  const token = nanoid()

  response.cookies.set("x-auth-token", token, {
    path:"/",
    httpOnly:true,
    secure: process.env.Node_Env === "production",
    sameSite: "strict",
  })

  return response

  await redis.hset(`meta:${roomId}`, {
    connected: [...meta.connected, token],
    
  })

  // overview : ckeck if the suer is allowed to join room 
  // if they are : let them pass
  // if they are not : send them back to lobby

}

export const config ={
  matcher: "/room/:path*",
}