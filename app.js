const express = require('express')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const path = require('path')
const app = express()
app.use(express.json())

let db = null
const dbPath = path.join(__dirname, 'cricketTeam.db')

const initialiseDBAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('Server Running at http://localhost:3000/')
    })
  } catch (e) {
    console.log(`DB Error: ${e.message}`)
    process.exit(1)
  }
}
initialiseDBAndServer()

const playerObject = dbObject => {
  return {
    playerId: dbObject.player_id,
    playerName: dbObject.player_name,
    jerseyNumber: dbObject.jersey_number,
    role: dbObject.role,
  }
}

//api1
app.get('/players/', async (req, res) => {
  const getPlayerQuery = `
    select 
     *
    from
      cricket_team
  ;`
  const data = await db.all(getPlayerQuery)
  res.send(data.map(player => playerObject(player)))
})

//api2
app.post('/players/', async (req, res) => {
  const {playerName, jerseyNumber, role} = req.body
  const postPlayerQuery = `
    insert into
      cricket_team(player_name, jersey_number, role)
    values (
      '${playerName}',
      '${jerseyNumber}',
      '${role}'
    )
  ;`
  await db.run(postPlayerQuery)
  res.send('Player Added to Team')
})

//api3
app.get('/players/:playerId/', async (req, res) => {
  const {playerId} = req.params
  const getPlayerQuery = `
    select
      *
    from
      cricket_team
    where
      player_id = ${playerId}
  ;`
  const data = await db.get(getPlayerQuery)
  res.send(playerObject(data))
})

//api4
app.put('/players/:playerId/', async (req, res) => {
  const {playerId} = req.params
  const {playerName, jerseyNumber, role} = req.body
  const putPlayerQuery = `
    update cricket_team
    set
      player_name = '${playerName}',
      jersey_number = '${jerseyNumber}',
      role = '${role}'
    where 
      player_id = '${playerId}';`

  await db.get(putPlayerQuery)
  res.send('Player Details Updated')
})

//api 5
app.delete('/players/:playerId/', async (req, res) => {
  const {playerId} = req.params
  const deletePlayer = `
    delete from cricket_team
    where 
      player_id = '${playerId}'
  ;`
  await db.run(deletePlayer)
  res.send('Player Removed')
})

module.exports = app
