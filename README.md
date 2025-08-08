# HTML Tag Templating Language

## Example

`index.html`

```html
<html lang="en">
    <head>
        <script src="./script.js"></script>
        <script src="./components/card.html"></script>
        <link href="styles.css" rel="stylesheet" />
    </head>

    <body>
        <let 
            name="people" 
            value='[
                { name: "Bob", age: 15 },
                { name: "Liam", age: 22 },
                { name: "Alice", age: 17 },
                { name: "Rose", age: 24 },
            ]'
        ></let>

        <div class="people">
            <for each="person" in="people">
                <card name="person.name" age="person.age"></card>
            </for>
        </div>
    </body>
</html>
```

`components/card.html`

```html
extern(`
<component name="card">
    <div class="person">
        <h1>#{name} - #{age}</h1>

        <if condition="age < 18">
            <p>Not allowed alcohol</p>
        </if>

        <if condition="age >= 18">
            <p>Allowed alcohol</p>
        </if>
    </div>
</component>
`)
`````

`output`

![output image](https://i.imgur.com/j8V20hL.png)
