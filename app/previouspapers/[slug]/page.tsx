'use client'

import { useState } from 'react'

export default function ScrapedPage() {
  const [count, setCount] = useState(0)

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <div>
        <h1 className="text-2xl mb-4">Test Component</h1>
        <p>Count: {count}</p>
        <button onClick={() => setCount(count + 1)} className="bg-blue-600 text-white px-4 py-2 rounded">
          Increment
        </button>
      </div>
    </div>
  )
}