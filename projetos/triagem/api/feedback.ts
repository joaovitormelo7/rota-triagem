import { Pool } from 'pg'
import type { Destino, Equipe, Resumo } from '../tipos.ts'

export interface Registro {
  resumo(): Promise<Resumo>
  registrar(previsto: Destino, correto: Equipe): Promise<void>
}

export function memoria(): Registro {
  let total = 0
  let confirmadas = 0
  return {
    async resumo() {
      return { banco: 'Memória', total, confirmadas }
    },
    async registrar(previsto, correto) {
      total++
      if (previsto === correto) confirmadas++
    },
  }
}

export const criarTabela = `
  CREATE TABLE IF NOT EXISTS rota_feedback (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    criado_em timestamptz NOT NULL DEFAULT now(),
    previsto text NOT NULL CHECK (previsto IN ('acesso','pagamento','entrega','revisão humana')),
    correto text NOT NULL CHECK (correto IN ('acesso','pagamento','entrega'))
  )`

type Consultar = (sql: string, args?: string[]) => Promise<{ rows: unknown[] }>

export function postgres(consultar: Consultar): Registro {
  return {
    async registrar(previsto, correto) {
      await consultar('INSERT INTO rota_feedback (previsto, correto) VALUES ($1, $2)', [
        previsto,
        correto,
      ])
    },
    async resumo() {
      const { rows } = await consultar(`
        SELECT count(*)::int AS total, count(*) FILTER (WHERE previsto = correto)::int AS confirmadas
        FROM rota_feedback`)
      const { total, confirmadas } = rows[0] as Pick<Resumo, 'total' | 'confirmadas'>
      return { banco: 'PostgreSQL', total, confirmadas }
    },
  }
}

export async function conectar(url?: string) {
  if (!url) return { registro: memoria(), fechar: async () => {} }
  const pool = new Pool({ connectionString: url, connectionTimeoutMillis: 5000 })
  await pool.query(criarTabela)
  return { registro: postgres((sql, args) => pool.query(sql, args)), fechar: () => pool.end() }
}
