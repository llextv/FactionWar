const mockAPI = {
  "factions": [
    {name: "faction--1", money: 100},
    {name: "faction--2", money: 10000},
    {name: "faction--3", money: 1000000}
  ],
  "wars": [
    {attacker: "faction--1", defender: "faction--2"},
    {attacker: "faction--2", defender: "faction--3"}
  ],
  "assaults": [
    {name: "assault--1"},
    {name: "assault--2"}
  ],
  "items": [
    {name: "item--1"},
    {name: "item--2"}
  ],
  "bases": [
    {name: "base--1", faction: "faction--1"},
    {name: "base--2", faction: "faction--2"}
  ],
  "baseTypes": [
    {name: "base--1", cost: 12000},
    {name: "base--2", cost: 430000}
  ],
  "usage": [
    {time: "00:00", usage: 20},
    {time: "04:00", usage: 5},
    {time: "06:00", usage: 50}
  ],
  "messagePerDay": [
    200,
    1000,
    800,
    1500,
    200,
    500,
    1300
  ],
  "commandDistribution": [
    {percent: 20, name: "Faction Management"},
    {percent: 40, name: "Base Management"},
    {percent: 10, name: "War Management"},
    {percent: 30, name: "Item Management"},
  ],
}

export default mockAPI;