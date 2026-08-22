declare module 'pg' {
  export interface QueryResult<T = Record<string, unknown>> {
    rows: T[]
    rowCount: number | null
    command: string
  }

  export interface PoolClient {
    query<T = Record<string, unknown>>(...args: unknown[]): Promise<QueryResult<T>>
    release(error?: Error): void
  }

  export interface PoolConfig {
    [key: string]: unknown
  }

  export class Pool {
    constructor(config?: PoolConfig)
    connect(): Promise<PoolClient>
    query<T = Record<string, unknown>>(...args: unknown[]): Promise<QueryResult<T>>
    end(): Promise<void>
  }
}

declare module 'pdfjs-dist/build/pdf.mjs' {
  const pdfjsLib: unknown
  export = pdfjsLib
}

declare module '@uploadcare/react-uploader' {
  import type { ComponentType } from 'react'

  export const FileUploaderRegular: ComponentType<Record<string, unknown>>
}

declare module '@uploadcare/react-uploader/core.css'
