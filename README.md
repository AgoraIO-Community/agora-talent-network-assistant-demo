# Talent network voice assistant

Community recipe by [Hermes (@digitallysavvy)](https://github.com/digitallysavvy)

![A glass profile card above a colorful voice waveform](docs/recipe-cover.webp)

Practice a startup talent application by talking with Quinn or filling out an adaptive form. This independent prototype uses the public a16z speedrun talent network signup flow as a reference. It cannot join the network, subscribe anyone or evaluate candidates.

**[Build the recipe](RECIPE.md)** · **[Review the question map](APPLICATION.md)**

Run with Node 24 and pnpm 9.15.9.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost](http://localhost:3000) and choose **Continue as Casey Rivera without voice** for a credential-free walkthrough. Voice requires the three settings in [env.local.example](env.local.example). Use fictional details. The questions after signup illustrate a possible continuation.

The Agora integration adapts the Agora Community Next.js voice demo pattern under the included MIT license. All interface elements use HTML, CSS and Lucide icons.

## Preview

![Desktop application](.github/screenshots/start.png)

<img src=".github/screenshots/choices.png" alt="Student arrangement picker on mobile" width="320">
