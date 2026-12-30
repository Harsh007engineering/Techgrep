import type { CompletionContext, CompletionResult } from '@codemirror/autocomplete'

const MONGO_COMPLETIONS = [
  { label: 'db.students.find({})', type: 'method', info: 'Find all student documents' },
  { label: 'db.students.findOne({})', type: 'method', info: 'Find the first matching student' },
  { label: 'db.students.insertOne({})', type: 'method', info: 'Insert one student document' },
  { label: 'db.students.insertMany([])', type: 'method', info: 'Insert multiple students' },
  { label: 'db.students.updateOne({}, { $set: {} })', type: 'method', info: 'Update first match' },
  { label: 'db.students.updateMany({}, { $set: {} })', type: 'method', info: 'Update all matches' },
  { label: 'db.students.replaceOne({}, {})', type: 'method', info: 'Replace matching document' },
  { label: 'db.students.deleteOne({})', type: 'method', info: 'Delete first match' },
  { label: 'db.students.deleteMany({})', type: 'method', info: 'Delete all matches' },
  { label: 'db.students.countDocuments({})', type: 'method', info: 'Count matching documents' },
  { label: 'db.students.aggregate([])', type: 'method', info: 'Run aggregation pipeline' },
  { label: 'db.teachers.find({})', type: 'method', info: 'Find all teacher documents' },
  { label: 'show collections', type: 'keyword', info: 'List collections in current database' },
  { label: 'show dbs', type: 'keyword', info: 'List databases' },
  { label: '$set', type: 'keyword', info: 'Set field value' },
  { label: '$unset', type: 'keyword', info: 'Remove field' },
  { label: '$inc', type: 'keyword', info: 'Increment numeric field' },
  { label: '$push', type: 'keyword', info: 'Append value to array' },
  { label: '$pull', type: 'keyword', info: 'Remove matching values from array' },
  { label: '$addToSet', type: 'keyword', info: 'Add unique value to array' },
  { label: '$gt', type: 'keyword', info: 'Greater than' },
  { label: '$gte', type: 'keyword', info: 'Greater than or equal' },
  { label: '$lt', type: 'keyword', info: 'Less than' },
  { label: '$lte', type: 'keyword', info: 'Less than or equal' },
  { label: '$in', type: 'keyword', info: 'Matches any value in array' },
  { label: '$nin', type: 'keyword', info: 'Matches none of the values' },
  { label: '$and', type: 'keyword', info: 'Logical AND' },
  { label: '$or', type: 'keyword', info: 'Logical OR' },
  { label: '$not', type: 'keyword', info: 'Logical NOT' },
  { label: '$all', type: 'keyword', info: 'Array contains all elements' },
  { label: '$size', type: 'keyword', info: 'Array exact length' },
  { label: '$elemMatch', type: 'keyword', info: 'Array element matches query' },
  { label: '$expr', type: 'keyword', info: 'Aggregation expression in filter' },
  { label: '$avg', type: 'keyword', info: 'Average of numeric values' },
  { label: '$group', type: 'keyword', info: 'Group stage in aggregate()' },
  { label: '$match', type: 'keyword', info: 'Filter stage in aggregate()' },
  { label: 'ObjectId("")', type: 'function', info: 'Create MongoDB ObjectId' },
]

const NODE_COMPLETIONS = [
  { label: "const express = require('express');", type: 'keyword', info: 'Import Express' },
  { label: 'app.use(express.json());', type: 'method', info: 'Parse JSON request bodies' },
  { label: 'app.get("/", (req, res) => { res.send("OK"); });', type: 'method', info: 'GET route' },
  { label: 'app.post("/", (req, res) => { res.status(201).json(req.body); });', type: 'method', info: 'POST route' },
  { label: 'app.put("/:id", (req, res) => {});', type: 'method', info: 'PUT route' },
  { label: 'app.delete("/:id", (req, res) => {});', type: 'method', info: 'DELETE route' },
  { label: 'app.listen(3000, () => console.log("Listening on 3000"));', type: 'method', info: 'Start server' },
  { label: 'req.params', type: 'property', info: 'URL route parameters' },
  { label: 'req.query', type: 'property', info: 'Query string parameters' },
  { label: 'req.body', type: 'property', info: 'Parsed request payload' },
  { label: 'res.status(200).json({})', type: 'method', info: 'Send JSON response' },
  { label: 'res.send()', type: 'method', info: 'Send text/HTML/JSON response' },
  { label: 'res.setHeader()', type: 'method', info: 'Set response header' },
  { label: "fs.readFileSync('file.txt', 'utf8')", type: 'method', info: 'Read file synchronously' },
  { label: "fs.writeFileSync('out.txt', 'data')", type: 'method', info: 'Write file synchronously' },
  { label: 'fs.readdirSync(".")', type: 'method', info: 'List virtual files' },
  { label: 'path.join()', type: 'method', info: 'Join path segments' },
  { label: 'module.exports', type: 'variable', info: 'CommonJS export object' },
  { label: '__filename', type: 'variable', info: 'Current file path' },
  { label: '__dirname', type: 'variable', info: 'Current directory path' },
]

export function mongoCompletions(ctx: CompletionContext): CompletionResult | null {
  const word = ctx.matchBefore(/[\w.$]*/)
  if (!word || (word.from === word.to && !ctx.explicit)) return null
  return { from: word.from, options: MONGO_COMPLETIONS, validFor: /^[\w.$]*$/ }
}

export function nodeCompletions(ctx: CompletionContext): CompletionResult | null {
  const word = ctx.matchBefore(/[\w.$]*/)
  if (!word || (word.from === word.to && !ctx.explicit)) return null
  return { from: word.from, options: NODE_COMPLETIONS, validFor: /^[\w.$]*$/ }
}
