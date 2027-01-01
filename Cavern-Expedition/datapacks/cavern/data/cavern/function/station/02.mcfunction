execute if entity @s[y=-64,dy=99] run function cavern:go/02
execute if score @s cv_wait matches 0 unless entity @s[tag=cv_s1] if entity @s[x=1713,y=174,z=217,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:amethyst_block run function cavern:seal/02
execute if score @s cv_wait matches 0 if entity @s[x=1717,y=226,z=326,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:diamond_block run function cavern:go/01
execute if score @s cv_wait matches 0 if entity @s[x=1740,y=59,z=221,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:gold_block run function cavern:go/03
execute if score @s cv_clock matches 0 run function cavern:glints/02
