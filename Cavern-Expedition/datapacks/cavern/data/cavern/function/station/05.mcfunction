execute if entity @s[y=-64,dy=111] run function cavern:go/05
execute if score @s cv_wait matches 0 unless entity @s[tag=cv_s4] if entity @s[x=342,y=171,z=1816,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:amethyst_block run function cavern:seal/05
execute if score @s cv_wait matches 0 if entity @s[x=329,y=239,z=1783,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:diamond_block run function cavern:go/04
execute if score @s cv_wait matches 0 if entity @s[x=240,y=87,z=1838,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:gold_block run function cavern:go/06
execute if score @s cv_clock matches 0 run function cavern:glints/05
