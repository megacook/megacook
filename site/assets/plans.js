/* Plan data for the megacook calculator.
   "price" and "limits" are what each provider's own page said on the "verified" date.
   "tier" is megacook's suggestion (broke / mid / loaded), not a provider number.
   No referral links. To update: change the values and the verified date. */
window.MC_PLANS = {
  verified: '13 December 2026',
  tools: [
    { name: 'Claude Code', source: 'https://claude.com/pricing', plans: [
      { name: 'Free', price: '$0', tier: 'broke', limits: 'Limited usage every 5 hours and every week.', note: 'Claude Code is not included on the Free plan, so megacook has nothing to run in. The chat-app version at megacook.si/chat still works.' },
      { name: 'Pro', price: '$20/mo', tier: 'broke', limits: 'A five-hour session limit and a weekly limit, shared between Claude and Claude Code.' },
      { name: 'Max', price: '$100/mo', tier: 'mid', limits: '5x Pro usage, per five hours and per week.', source: 'https://support.claude.com/en/articles/11049741-what-is-the-max-plan' },
      { name: 'Ultra', price: '$200/mo', tier: 'loaded', limits: '10x Pro usage per week.' },
      { name: 'API, pay as you go', price: 'per use', tier: 'broke', limits: 'No plan allowance. You pay for every token.', note: 'In our testing, one 3-version megacook of a small game cost about $7 at list prices. Start on Broke and watch your bill.', source: 'https://platform.claude.com/docs/en/about-claude/pricing' }
    ]},
    { name: 'Codex (ChatGPT)', source: 'https://learn.chatgpt.com/docs/pricing', plans: [
      { name: 'Free', price: '$0', tier: 'broke', limits: 'Limited Codex access. No number published.' },
      { name: 'Go', price: '$8/mo', tier: 'broke', limits: 'Limited Codex access. No number published.' },
      { name: 'Plus', price: '$20/mo', tier: 'broke', limits: 'A set number of messages per 5 hours that depends on the model. Weekly limits may also apply.' },
      { name: 'Pro', price: '$100/mo', tier: 'mid', limits: 'No five-hour limit at the moment. Weekly figures not published.' },
      { name: 'Pro, higher tiers', price: '$200 or $500/mo', tier: 'loaded', limits: 'No five-hour limit at the moment. Weekly figures not published.' },
      { name: 'API key, pay as you go', price: 'per use', tier: 'broke', limits: 'No plan allowance. Charged at standard API rates.', note: 'You pay for every token. Start on Broke and watch your bill.' }
    ]},
    { name: 'GitHub Copilot', source: 'https://docs.github.com/en/copilot/get-started/plans', plans: [
      { name: 'Free', price: '$0', tier: 'broke', limits: 'Limited chat and agent usage.', source: 'https://github.com/features/copilot/plans' },
      { name: 'Pro', price: '$10/mo', tier: 'broke', limits: '1,500 AI credits a month.' },
      { name: 'Pro+', price: '$39/mo', tier: 'mid', limits: '7,000 AI credits a month.' },
      { name: 'Max', price: '$100/mo', tier: 'loaded', limits: '20,000 AI credits a month.' }
    ]},
    { name: 'Grok Build (was Cursor)', source: 'https://grok.com/pricing', plans: [
      { name: 'Free', price: '$0', tier: 'broke', limits: 'Limited Grok Build agent requests.' },
      { name: 'Plus', price: '$8/mo', tier: 'broke', limits: 'Base included usage. The pool refreshes weekly.' },
      { name: 'Premium', price: '$30/mo', tier: 'broke', limits: '4x Plus usage.' },
      { name: 'Super', price: '$100/mo', tier: 'mid', limits: '15x Plus usage.' },
      { name: 'Ultra', price: '$200/mo', tier: 'loaded', limits: '50x Plus usage.' },
      { name: 'Older Cursor plan', price: 'varies', tier: 'broke', limits: 'Not published for plans no longer on sale.', note: 'Old Cursor plans carry on for existing customers but their allowances are not published. Start on Broke and move up if you have room.', source: 'https://docs.grok.com/build/agents-window/models-and-pricing' }
    ]},
    { name: 'Antigravity (Google)', source: 'https://antigravity.google/pricing', plans: [
      { name: 'Free', price: '$0', tier: 'broke', limits: 'Baseline agent quota, refreshed weekly.' },
      { name: 'Google AI Plus', price: '$4.99/mo', tier: 'broke', limits: 'A quota refreshed weekly, the same as Free.', source: 'https://antigravity.google/docs/plans' },
      { name: 'Google AI Pro', price: '$19.99/mo', tier: 'broke', limits: 'A higher quota, refreshed every five hours until the weekly limit is reached.' },
      { name: 'Google AI Ultra 5x', price: '$99.99/mo', tier: 'mid', limits: '5x the Pro quota.', source: 'https://gemini.google/us/subscriptions/' },
      { name: 'Google AI Ultra 20x', price: '$199.99/mo', tier: 'loaded', limits: '20x the Pro quota.', source: 'https://gemini.google/us/subscriptions/' }
    ]}
  ]
};
