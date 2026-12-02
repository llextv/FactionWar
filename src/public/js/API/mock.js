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
  ]
}

export default mockAPI;