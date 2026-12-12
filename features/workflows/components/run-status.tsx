'use client'

import { useRealtimeRun } from '@trigger.dev/react-hooks'
import type { helloWorldTask } from '@/trigger/hello-world'

interface RunStatusProps {
  runId: string
  publicAccessToken: string
}

export function RunStatus({ runId, publicAccessToken }: RunStatusProps) {
  const { run, error } = useRealtimeRun<typeof helloWorldTask>(runId, {
    accessToken: publicAccessToken,
    skipColumns: ['payload'],
  })

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3">
        <p className="text-sm font-medium text-destructive">Error</p>
        <p className="text-xs text-destructive/80">{error.message}</p>
      </div>
    )
  }

  if (!run) {
    return (
      <div className="rounded-lg border border-border bg-muted/50 p-3">
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-border bg-card p-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">Status</p>
          <span
            className="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium"
            style={{
              backgroundColor:
                run.status === 'COMPLETED'
                  ? 'hsl(var(--success) / 0.1)'
                  : run.status === 'EXECUTING'
                    ? 'hsl(var(--primary) / 0.1)'
                    : run.status === 'FAILED'
                      ? 'hsl(var(--destructive) / 0.1)'
                      : 'hsl(var(--muted))',
              color:
                run.status === 'COMPLETED'
                  ? 'hsl(var(--success))'
                  : run.status === 'EXECUTING'
                    ? 'hsl(var(--primary))'
                    : run.status === 'FAILED'
                      ? 'hsl(var(--destructive))'
                      : 'hsl(var(--muted-foreground))',
            }}
          >
            {run.status}
          </span>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-3">
        <p className="mb-1 text-xs text-muted-foreground">Run ID</p>
        <p className="font-mono text-xs">{run.id}</p>
      </div>

      {run.output && (
        <div className="rounded-lg border border-border bg-card p-3">
          <p className="mb-2 text-sm font-medium">Output</p>
          <pre className="overflow-x-auto text-xs">
            {JSON.stringify(run.output, null, 2)}
          </pre>
        </div>
      )}

      {run.error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3">
          <p className="mb-1 text-sm font-medium text-destructive">
            Task Error
          </p>
          <p className="text-xs text-destructive/80">{run.error.message}</p>
        </div>
      )}
    </div>
  )
}
