import React from 'react';
import { Activity, ArrowRight, Check, Flame, Zap } from 'lucide-react';
import { Badge } from './Badge';
import { Button } from './Button';
import { Card } from './Card';
import { Panel } from './Panel';

export const DesignSystemPreview: React.FC = () => {
  return (
    <div className="min-h-screen bg-chess-bg p-8 text-chess-text">
      <div className="mx-auto max-w-5xl space-y-10">
        <header className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-chess-accent">
            ChessCraft v2
          </p>

          <h1 className="text-4xl font-semibold tracking-tight">
            Design System Preview
          </h1>

          <p className="max-w-2xl text-sm leading-6 text-chess-muted">
            Temporary showcase for the ChessCraft v2 visual system.
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-chess-subtle">
            Buttons
          </h2>

          <div className="flex flex-wrap gap-3">
            <Button>
              <Zap className="h-4 w-4" />
              Primary
            </Button>

            <Button variant="secondary">
              <Activity className="h-4 w-4" />
              Secondary
            </Button>

            <Button variant="ghost">
              Ghost
            </Button>

            <Button variant="danger">
              Danger
            </Button>

            <Button>
              Continue
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-chess-subtle">
            Badges
          </h2>

          <div className="flex flex-wrap gap-3">
            <Badge>Default</Badge>

            <Badge variant="accent">
              <Zap className="mr-1 h-3 w-3" />
              Accent
            </Badge>

            <Badge variant="success">
              <Check className="mr-1 h-3 w-3" />
              Success
            </Badge>

            <Badge variant="warning">
              <Flame className="mr-1 h-3 w-3" />
              Warning
            </Badge>

            <Badge variant="danger">
              Danger
            </Badge>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <Card className="p-6">
            <div className="space-y-3">
              <Badge variant="accent">Tactics</Badge>

              <h3 className="text-2xl font-semibold tracking-tight">
                Tactical Vision
              </h3>

              <p className="text-sm leading-6 text-chess-muted">
                Train your tactical awareness and improve your ability to
                recognize winning patterns.
              </p>

              <Button className="mt-2">
                Start training
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </Card>

          <Card interactive className="p-6">
            <div className="space-y-3">
              <Badge variant="success">Analysis</Badge>

              <h3 className="text-2xl font-semibold tracking-tight">
                Deep Analysis
              </h3>

              <p className="text-sm leading-6 text-chess-muted">
                Explore positions with Stockfish and understand the ideas
                behind every move.
              </p>

              <Button variant="secondary" className="mt-2">
                Open analysis
              </Button>
            </div>
          </Card>
        </section>

        <Panel elevated className="p-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-chess-subtle">
                Current rating
              </p>

              <div className="mt-2 flex items-end gap-3">
                <span className="text-5xl font-semibold tracking-tight">
                  1420
                </span>

                <Badge variant="success">+24</Badge>
              </div>
            </div>

            <div className="text-sm text-chess-muted">
              <span className="text-chess-text">18</span> puzzles solved
              today
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
};