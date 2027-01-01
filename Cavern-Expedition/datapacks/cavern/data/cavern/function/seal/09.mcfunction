tag @s add cv_s8
scoreboard players add @s cv_marks 1
playsound minecraft:entity.experience_orb.pickup player @s ~ ~ ~ 0.8 1.1
particle minecraft:end_rod ~ ~1 ~ 0.7 0.6 0.7 0.03 18 normal @s
tellraw @s ["",{"text":"◆  大時計の印   ","color":"light_purple"},{"score":{"name":"@s","objective":"cv_marks"}},{"text":" / 10","color":"gray"}]
execute if score @s cv_marks matches 10 run function cavern:complete
