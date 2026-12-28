# Photos for the starter list

Pictures of the owner's design pages go here as `.jpg`, each with the web address of its product in `src/services/starter/list.ts`, for example `maharani-lakshmi-haaram.jpg`. `pooja-room.jpg` stands for the Pooja Essentials collection.

Only the pictures inside the owner's files are used. The photos that the second page loads from other shops are not: they belong to those shops.

Git leaves them out. This repository is public, and the page they came from says "Publication rights not verified". When the owner confirms the rights, take the line for this folder out of `.gitignore` and add `./starter-photos/*.jpg` to `outputFileTracingIncludes` in `next.config.ts`.

Without them the list still loads. The website then says "Photography pending".
