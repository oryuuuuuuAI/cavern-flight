scoreboard players set @s lamp 0
scoreboard players add @s cv_lamp 1
execute if score @s cv_lamp matches 2.. run scoreboard players set @s cv_lamp 0
execute if score @s cv_lamp matches 1 run effect give @s minecraft:night_vision infinite 0 true
execute if score @s cv_lamp matches 0 run effect clear @s minecraft:night_vision
execute if score @s cv_lamp matches 1 run title @s actionbar {"text":"暗視をオンにしました","color":"green"}
execute if score @s cv_lamp matches 0 run title @s actionbar {"text":"暗視をオフにしました","color":"white"}
