execute if entity @s[y=-64,dy=138] run function cavern:go/10
execute if score @s cv_wait matches 0 unless entity @s[tag=cv_s9] if entity @s[x=1740,y=122,z=3392,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:amethyst_block run function cavern:seal/10
execute if score @s cv_wait matches 0 if entity @s[x=1739,y=262,z=3331,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:diamond_block run function cavern:go/09
execute if score @s cv_wait matches 0 if entity @s[x=1700,y=122,z=3354,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:gold_block run function cavern:go/01
execute if score @s cv_clock matches 0 run function cavern:glints/10
