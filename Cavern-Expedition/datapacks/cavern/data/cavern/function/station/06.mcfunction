execute if entity @s[y=-64,dy=121] run function cavern:go/06
execute if score @s cv_wait matches 0 unless entity @s[tag=cv_s5] if entity @s[x=1830,y=106,z=1753,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:amethyst_block run function cavern:seal/06
execute if score @s cv_wait matches 0 if entity @s[x=1761,y=120,z=1860,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:diamond_block run function cavern:go/05
execute if score @s cv_wait matches 0 if entity @s[x=1801,y=114,z=1691,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:gold_block run function cavern:go/07
execute if score @s cv_clock matches 0 run function cavern:glints/06
