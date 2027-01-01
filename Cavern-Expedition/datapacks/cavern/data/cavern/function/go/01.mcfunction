scoreboard players set @s cv_zone 1
scoreboard players set @s cv_wait 20
scoreboard players set @s dive 0
scoreboard players set @s rescue 0
tp @s 256.5 164 461.5 180.0 4
spawnpoint @s 256 164 461
execute at @s run playsound minecraft:block.amethyst_block.chime player @s ~ ~ ~ 0.85 1.0
title @s times 10 38 12
title @s subtitle {"text":"01 / 10     地上","color":"white"}
title @s title {"text":"オース","color":"#F3BB65"}
