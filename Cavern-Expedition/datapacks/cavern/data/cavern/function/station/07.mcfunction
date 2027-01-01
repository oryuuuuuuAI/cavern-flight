execute if entity @s[y=-64,dy=131] run function cavern:go/07
execute if score @s cv_wait matches 0 unless entity @s[tag=cv_s6] if entity @s[x=3402,y=118,z=1829,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:amethyst_block run function cavern:seal/07
execute if score @s cv_wait matches 0 if entity @s[x=3280,y=157,z=1729,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:diamond_block run function cavern:go/06
execute if score @s cv_wait matches 0 if entity @s[x=3243,y=151,z=1744,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:gold_block run function cavern:go/08
execute if score @s cv_clock matches 0 run function cavern:glints/07
