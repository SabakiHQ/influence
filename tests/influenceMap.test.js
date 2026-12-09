const {test} = require('node:test')
const assert = require('node:assert/strict')
const influence = require('..')
const data = require('./data')

test('should return same dimensions of input data', () => {
  let result = influence.map(data.unfinished)

  assert.equal(data.unfinished.length, result.length)
  assert.equal(data.unfinished[0].length, result[0].length)
})

test('should have same sign as stones on stone vertices', () => {
  let result = influence.map(data.unfinished)

  for (let y = 0; y < data.unfinished.length; y++) {
    for (let x = 0; x < data.unfinished[0].length; x++) {
      if (data.unfinished[y][x] === 0) continue
      assert.equal(result[y][x], data.unfinished[y][x])
    }
  }
})

test('should return a number between -1 and 1', () => {
  let result = influence.map(data.unfinished)

  for (let y = 0; y < data.unfinished.length; y++) {
    for (let x = 0; x < data.unfinished[0].length; x++) {
      assert.ok(-1 <= result[y][x])
      assert.ok(result[y][x] <= 1)
    }
  }
})

test('should return -1, 0, 1 if discrete is set to true', () => {
  let result = influence.map(data.unfinished, {discrete: true})

  for (let y = 0; y < data.unfinished.length; y++) {
    for (let x = 0; x < data.unfinished[0].length; x++) {
      assert.ok([-1, 0, 1].includes(result[y][x]))
    }
  }
})

test('a stone at 3 3 should control the corner', () => {
  let board = [...Array(19)].map((_) => Array(19).fill(0))
  board[2][2] = 1
  board[16][16] = -1

  let result = influence.map(board, {discrete: true})
  assert.ok(
    [
      [0, 0],
      [1, 0],
      [2, 0],
      [1, 1],
      [2, 1],
    ].every(([x, y]) => result[y][x] === 1 && result[x][y] === 1),
  )
})

test('should not have holes or single point areas', () => {
  let result = influence.map(data.middle, {discrete: true})

  for (let y = 0; y < data.middle.length; y++) {
    for (let x = 0; x < data.middle[0].length; x++) {
      if (data.middle[y][x] !== 0) continue

      let neighbors = [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1],
      ].filter(([i, j]) => result[j] && result[j][i] != null)

      if (neighbors.length === 0) continue

      let sign =
        result[y][x] === 0 ? result[neighbors[0][1]][neighbors[0][0]] : 0

      if (result[y][x] === 0 && sign === 0) continue

      assert.notDeepEqual(
        neighbors.map(([i, j]) => result[j][i]),
        neighbors.map((_) => sign),
      )
    }
  }
})
