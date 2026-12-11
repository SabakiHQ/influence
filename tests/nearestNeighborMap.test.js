const {test} = require('node:test')
const assert = require('node:assert/strict')
const influence = require('..')
const data = require('./data')

test('should return same dimensions of input data', () => {
  let result = influence.nearestNeighborMap(data.unfinished, 1)

  assert.equal(data.unfinished.length, result.length)
  assert.equal(data.unfinished[0].length, result[0].length)
})

test('only stone positions of the same color should have value 0', () => {
  let sign = -1
  let result = influence.nearestNeighborMap(data.unfinished, sign)

  for (let y = 0; y < data.unfinished.length; y++) {
    for (let x = 0; x < data.unfinished[0].length; x++) {
      if (data.unfinished[y][x] === sign) {
        assert.equal(result[y][x], 0)
      } else {
        assert.notEqual(result[y][x], 0)
      }
    }
  }
})
