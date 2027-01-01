execute if entity @s[y=-64,dy=160] run function cavern:go/08
execute if score @s cv_wait matches 0 unless entity @s[tag=cv_s7] if entity @s[x=4747,y=128,z=1791,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:amethyst_block run function cavern:seal/08
execute if score @s cv_wait matches 0 if entity @s[x=4863,y=110,z=1942,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:diamond_block run function cavern:go/07
execute if score @s cv_wait matches 0 if entity @s[x=4879,y=101,z=1787,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:gold_block run function cavern:go/09
execute if score @s cv_clock matches 0 run function cavern:glints/08
