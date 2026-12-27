## Serenity Docs

The JSON Schema of the config (`public/schema.json`) and the facts of each rule
(`src/data/rules.json`) come from [Serenity](https://github.com/serenitysz/serenity).
After a change to either, write them again with a binary that has it:

```sh
SERENITY=../serenity/serenity npm run sync
```

`/v<version>/schema.json` needs nothing: it reads the file from the tag of that
version (see `vercel.json`).
