execute if entity @s[y=-64,dy=96] run function cavern:go/03
execute if score @s cv_wait matches 0 unless entity @s[tag=cv_s2] if entity @s[x=3317,y=80,z=213,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:amethyst_block run function cavern:seal/03
execute if score @s cv_wait matches 0 if entity @s[x=3219,y=84,z=275,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:diamond_block run function cavern:go/02
execute if score @s cv_wait matches 0 if entity @s[x=3430,y=84,z=268,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:gold_block run function cavern:go/04
execute if score @s cv_clock matches 0 run function cavern:glints/03
