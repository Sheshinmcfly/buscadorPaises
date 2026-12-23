# buscadorPaises — instrucciones de sesión

> ## Este repositorio es parte de una red de conocimiento
>
> No trabaja solo. La red vive en **`github.com/Sheshinmcfly/red-de-conocimiento`** (privado) y
> contiene la memoria técnica, el estado de las demás líneas de trabajo, las reglas de gobierno y
> el ritual de cierre, que aplican también aquí.
>
> **Una sesión abierta sobre este repositorio no la ve por su cuenta.** El aislamiento entre
> sesiones es mutuo: cada una solo alcanza lo que tiene adjunto. Por eso este aviso existe — es el
> único canal que cruza, y hay que seguirlo a mano:
>
> **Mira primero si ya la tienes al lado.** Una sesión con varios repositorios adjuntos los recibe
> como carpetas hermanas, y entonces no hay nada que clonar:
>
> ```
> ls ../red-de-conocimiento/projects/memory/MEMORY.md 2>/dev/null || git clone --depth 1 https://github.com/Sheshinmcfly/red-de-conocimiento /tmp/red
> ```
>
> Clonar cuando ya está adjunta crea una segunda copia que se queda vieja, y peor: se puede acabar
> escribiendo en ella. Y medido el 23-dic: **el `CLAUDE.md` de un repositorio hermano no se carga**,
> así que este aviso solo lo ve quien trabaja *dentro* de este repositorio.
>
> Empezar por `/tmp/red/CLAUDE.md` (cómo se trabaja y cómo se cierra),
> `/tmp/red/projects/memory/MEMORY.md` (el índice de todo lo que se sabe) y
> `/tmp/red/sessions/administrador-proyectos.md` (en qué quedó esto).
>
> **Antes de decidir algo que no sea trivial, léela**, para no reinventar lo ya resuelto ni
> contradecir una decisión tomada en otra sesión. Y **después de trabajar, escribe allí lo
> aprendido**: un dato que quedó solo en el chat se perdió. Si pertenece a la red y no a este
> repositorio, se commitea allá, no se copia aquí.

## Qué es este repositorio

Buscador de paises (Angular). Proyecto del portafolio, PUBLICO en GitHub y desplegado como Static Web App en Azure (atlasmundi). Cuidado con lo que se escribe: README, descripcion y topics los lee cualquiera.

## Dos reglas que no se negocian

1. **Español neutro, con tuteo.** Nunca voseo (podés, elegí, hacé) ni giros locales (acá → aquí).
   Aplica a la conversación y a todo lo que se produzca: código, textos de interfaz, README,
   documentos y mensajes de commit.

2. **Nada que el usuario firme o publique alude a IA.** Ni en los mensajes de commit, ni en el
   autor o los *trailers* (**nunca** `Co-Authored-By`), ni en código, comentarios, README,
   descripciones o *topics*. **El autor de los commits es el usuario.** Antes de empujar, auditar
   con `grep -iE "claude|anthropic|openai|gpt|copilot|co-authored-by"`.
   *(Los archivos de herramientas como este sí pueden existir: la regla protege su firma y sus
   textos, no la herramienta con la que se trabaja.)*

## Al cerrar

"Guarda cambios", "seguimos mañana" y equivalentes disparan el ritual completo que está en
`/tmp/red/CLAUDE.md`: actualizar los `.md` de la red, commitear con el usuario como autor,
`git merge origin/<principal>` **antes** de unir, empujar, y borrar la rama **solo tras verificar
que la unión quedó**. Nunca `--force`.
