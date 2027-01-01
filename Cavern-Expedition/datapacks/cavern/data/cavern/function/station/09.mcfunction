execute if entity @s[y=-64,dy=115] run function cavern:go/09
execute if score @s cv_wait matches 0 unless entity @s[tag=cv_s8] if entity @s[x=282,y=207,z=3366,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:amethyst_block run function cavern:seal/09
execute if score @s cv_wait matches 0 if entity @s[x=277,y=211,z=3426,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:diamond_block run function cavern:go/08
execute if score @s cv_wait matches 0 if entity @s[x=353,y=115,z=3367,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:gold_block run function cavern:go/10
execute if score @s cv_clock matches 0 run function cavern:glints/09
