---
layout: home

hero:
  name: '@anil-labs/debounce'
  text: Debounce & throttle for every framework
  tagline: Strictly-typed, zero-dependency utilities - leading/trailing/maxWait, AbortSignal, rafThrottle, idleDebounce, debounceByKey & debounceAsync - with first-class bindings for React, Vue, Svelte, Solid, Angular, Preact, Qwik and Lit.
  actions:
    - theme: brand
      text: Get Started
      link: /guide/getting-started
    - theme: alt
      text: Why debounce?
      link: /guide/introduction
    - theme: alt
      text: Live Demos
      link: https://anil-labs-debounce.vercel.app

features:
  - icon: 🎯
    title: Zero `any`, perfect inference
    details: Every function preserves its argument and return types. Your editor knows exactly what a debounced callback takes and returns - no casts, no guesswork.
  - icon: 🧰
    title: Six focused utilities
    details: debounce, throttle, rafThrottle, idleDebounce, debounceByKey and debounceAsync - leading/trailing/maxWait options, plus .cancel(), .flush() and .pending() on every one.
  - icon: 🧩
    title: Eight framework bindings
    details: Idiomatic hooks, composables, stores, signals and controllers for React, Vue, Svelte, Solid, Angular, Preact, Qwik and Lit - all built on the same core.
  - icon: 🪶
    title: Zero dependencies
    details: The core is a few kilobytes with no runtime dependencies. Ships ESM, CJS and an IIFE global for CDN use.
  - icon: 🛑
    title: AbortSignal-aware
    details: Cancel debounced work with a standard AbortSignal, and let debounceAsync abort the in-flight request when a newer call supersedes it.
  - icon: 🧪
    title: Tested & tree-shakeable
    details: A thorough Vitest suite covers the core and every adapter. sideEffects:false means you only ship what you import.
---
